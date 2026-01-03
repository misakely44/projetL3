import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

// 🆕 Select shadcn
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";

// 🆕 Service bureaux
import { officeService, Office } from "@/services/officeService";

/* ---------------- SCHÉMAS ---------------- */

const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  // 🔐 aligné avec le backend: Password::min(6)
  password: z.string().min(6, "Mot de passe trop court (min. 6 caractères)"),
});

const accountTypes = ["user", "agent"] as const;
type AccountType = (typeof accountTypes)[number];

const registerBase = z.object({
  accountType: z.enum(accountTypes),
  email: z.string().email("Email invalide"),
  // 🔐 min. 6 pour matcher Password::min(6)
  password: z.string().min(6, "Mot de passe trop court (min. 6 caractères)"),
  confirm: z.string().min(6, "Confirmez le mot de passe (min. 6 caractères)"),
  phone: z.string().min(3, "Numéro trop court"),
  // ⚙️ name va servir à "Nom complet" pour USER
  // et "Nom de l'agent" pour AGENT
  name: z.string().optional(),
  // 🆕 Bureau / Service (string, comme avant)
  office: z.string().optional(),
  speciality: z.enum(["Logiciel", "Matériel", "Réseaux"]).optional(),
});

const registerSchema = registerBase.superRefine((data, ctx) => {
  // mot de passe = confirmation
  if (data.password !== data.confirm) {
    ctx.addIssue({
      code: "custom",
      path: ["confirm"],
      message: "Les mots de passe ne correspondent pas",
    });
  }

  // si agent → nom + spécialité obligatoires
  if (data.accountType === "agent") {
    if (!data.name || data.name.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["name"],
        message: "Le nom est obligatoire pour un agent support",
      });
    }

    if (!data.speciality) {
      ctx.addIssue({
        code: "custom",
        path: ["speciality"],
        message: "Veuillez choisir une spécialité",
      });
    }
  }

  // 🆕 si utilisateur → nom complet + bureau / service obligatoires
  if (data.accountType === "user") {
    if (!data.name || data.name.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["name"],
        message: "Le nom complet est obligatoire pour un utilisateur",
      });
    }

    if (!data.office || data.office.trim().length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["office"],
        message: "Le bureau / service est obligatoire pour un utilisateur",
      });
    }
  }
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerBase>;

/* ---------------- COMPONENT ---------------- */

export default function Login() {
  const { toast } = useToast();
  const { setUser } = useAuth();
  const [tab, setTab] = useState<"login" | "register">("login");

  // 🆕 Liste des bureaux
  const [offices, setOffices] = useState<Office[]>([]);
  const [loadingOffices, setLoadingOffices] = useState(false);

  /* ----- CHARGEMENT DES BUREAUX ----- */
  useEffect(() => {
    const fetchOffices = async () => {
      try {
        setLoadingOffices(true);
        const data = await officeService.list();
        setOffices(data);
      } catch (error) {
        console.error("Erreur chargement bureaux:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger la liste des bureaux.",
          variant: "destructive",
        });
      } finally {
        setLoadingOffices(false);
      }
    };

    fetchOffices();
  }, [toast]);

  /* ----- FORM CONNEXION ----- */

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onLoginSubmit = async (values: LoginFormValues) => {
    try {
      const { data } = await apiClient.post("/v1/login", values);

      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_user", JSON.stringify(data.user));
      setUser(data.user);

      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${data.user.name ?? ""}`,
      });

      // La redirection est gérée par RoleRedirect sur "/"
      window.location.replace("/");
    } catch (error: any) {
      console.error("Erreur login:", error);
      toast({
        title: "Erreur de connexion",
        description:
          error?.response?.data?.message ||
          "Impossible de vous connecter. Vérifiez vos identifiants.",
        variant: "destructive",
      });
    }
  };

  /* ----- FORM INSCRIPTION ----- */

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      accountType: "user",
      email: "",
      password: "",
      confirm: "",
      phone: "",
      name: "",
      office: "",
      speciality: undefined,
    },
  });

  const accountType = registerForm.watch("accountType");

  const onRegisterSubmit = async (values: RegisterFormValues) => {
    try {
      // Préparer le payload pour Laravel
      const payload = {
        // 🔥 IMPORTANT : "support" (pas "agent") pour coller au backend
        role: values.accountType === "agent" ? "support" : "user",
        email: values.email,
        password: values.password,
        password_confirmation: values.confirm,
        phone: values.phone,
        // 👇 On envoie maintenant le nom pour les 2 types
        name: values.name ?? null,
        // 👇 Nouveau : bureau / service pour les utilisateurs (toujours une string)
        office: values.accountType === "user" ? values.office : null,
        speciality: values.accountType === "agent" ? values.speciality : null,
      };

      await apiClient.post("/v1/register", payload);

      toast({
        title: "Inscription réussie",
        description:
          values.accountType === "agent"
            ? "Votre demande de compte support a été envoyée. Un administrateur doit la valider avant la connexion."
            : "Votre demande de compte utilisateur a été envoyée. Un administrateur doit la valider avant la connexion.",
      });

      // Reset du formulaire et retour à l’onglet connexion
      registerForm.reset({
        accountType: "user",
        email: "",
        password: "",
        confirm: "",
        phone: "",
        name: "",
        office: "",
        speciality: undefined,
      });
      setTab("login");
    } catch (error: any) {
      console.error("Erreur inscription:", error);

      // Récupérer un éventuel message de validation Laravel
      const validationErrors = error?.response?.data?.errors;
      let firstError =
        error?.response?.data?.message ||
        "Impossible de créer le compte pour le moment.";

      if (validationErrors && typeof validationErrors === "object") {
        const firstKey = Object.keys(validationErrors)[0];
        if (firstKey && Array.isArray(validationErrors[firstKey])) {
          firstError = validationErrors[firstKey][0] || firstError;
        }
      }

      toast({
        title: "Erreur d'inscription",
        description: firstError,
        variant: "destructive",
      });
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* TITRE */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-sky-900">
            MTEFPLS <span className="text-red-600">- Système IT</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Ministère du Travail, de l&apos;Emploi et des Lois Sociales
          </p>
          <p className="text-xs text-slate-400">
            Veuillez vous connecter pour accéder au tableau de bord.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-center text-lg font-semibold">
              Authentification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as any)}
              className="w-full"
            >
              <TabsList className="grid grid-cols-2 mb-4">
                <TabsTrigger value="login">Connexion</TabsTrigger>
                <TabsTrigger value="register">Inscription</TabsTrigger>
              </TabsList>

              {/* ---------- ONGLET CONNEXION ---------- */}
              <TabsContent value="login">
                <Form {...loginForm}>
                  <form
                    onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="votre.email@exemple.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mot de passe</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full mt-2"
                      disabled={loginForm.formState.isSubmitting}
                    >
                      {loginForm.formState.isSubmitting
                        ? "Connexion..."
                        : "Se connecter"}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              {/* ---------- ONGLET INSCRIPTION ---------- */}
              <TabsContent value="register">
                <Form {...registerForm}>
                  <form
                    onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                    className="space-y-4"
                  >
                    {/* Boutons de choix : Utilisateur vs Agent support */}
                    <FormField
                      control={registerForm.control}
                      name="accountType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Créer un compte</FormLabel>
                          <FormControl>
                            <div className="grid grid-cols-2 gap-2 mt-1">
                              <button
                                type="button"
                                onClick={() => field.onChange("user")}
                                className={`text-sm py-2 rounded-md border ${
                                  field.value === "user"
                                    ? "border-sky-500 bg-sky-50 text-sky-700"
                                    : "border-slate-200 bg-white text-slate-600"
                                }`}
                              >
                                Utilisateur
                              </button>
                              <button
                                type="button"
                                onClick={() => field.onChange("agent")}
                                className={`text-sm py-2 rounded-md border ${
                                  field.value === "agent"
                                    ? "border-sky-500 bg-sky-50 text-sky-700"
                                    : "border-slate-200 bg-white text-slate-600"
                                }`}
                              >
                                Agent support
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Champs spécifiques AGENT SUPPORT */}
                    {accountType === "agent" && (
                      <>
                        <FormField
                          control={registerForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nom de l&apos;agent</FormLabel>
                              <FormControl>
                                <Input placeholder="Nom complet" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={registerForm.control}
                          name="speciality"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Spécialité</FormLabel>
                              <FormControl>
                                <select
                                  className="border rounded-md px-3 py-2 text-sm w-full bg-white"
                                  {...field}
                                >
                                  <option value={"" as any}>
                                    Sélectionner une spécialité
                                  </option>
                                  <option value="Logiciel">Logiciel</option>
                                  <option value="Matériel">Matériel</option>
                                  <option value="Réseaux">Réseaux</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    {/* Champs spécifiques UTILISATEUR */}
                    {accountType === "user" && (
                      <>
                        <FormField
                          control={registerForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nom complet</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Ex : RATSIMBAZAFY Alphonse"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* 🆕 Bureau / Service via SELECT */}
                        <FormField
                          control={registerForm.control}
                          name="office"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bureau / Service</FormLabel>
                              <FormControl>
                                <Select
                                  value={field.value || ""}
                                  onValueChange={(value) => field.onChange(value)}
                                  disabled={loadingOffices}
                                >
                                  <SelectTrigger>
                                    <SelectValue
                                      placeholder={
                                        loadingOffices
                                          ? "Chargement des bureaux..."
                                          : "Sélectionnez votre bureau"
                                      }
                                    />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {offices.map((office) => (
                                      <SelectItem
                                        key={office.id}
                                        // on stocke dans "office" une string lisible
                                        value={`${office.code} - ${office.label}`}
                                      >
                                        {office.code} – {office.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </>
                    )}

                    {/* Email (commun aux 2 types) */}
                    <FormField
                      control={registerForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="votre.email@exemple.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Téléphone (commun) */}
                    <FormField
                      control={registerForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Téléphone</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Numéro de téléphone"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Mot de passe */}
                    <FormField
                      control={registerForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mot de passe</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Confirmation */}
                    <FormField
                      control={registerForm.control}
                      name="confirm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirmer le mot de passe</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="••••••••"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full mt-2"
                      disabled={registerForm.formState.isSubmitting}
                    >
                      {registerForm.formState.isSubmitting
                        ? "Création du compte..."
                        : "S'inscrire"}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
