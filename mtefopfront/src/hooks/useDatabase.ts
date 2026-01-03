import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export function useDatabase() {
  const { user } = useAuth()

  // Exemple pour récupérer des données d'une table
  const fetchData = async (tableName: string, filters?: any) => {
    try {
      let query = supabase.from(tableName).select('*')
      
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          query = query.eq(key, value)
        })
      }
      
      const { data, error } = await query
      
      if (error) {
        console.error('Erreur lors de la récupération des données:', error)
        return { data: null, error }
      }
      
      return { data, error: null }
    } catch (error) {
      console.error('Erreur:', error)
      return { data: null, error }
    }
  }

  // Exemple pour insérer des données
  const insertData = async (tableName: string, data: any) => {
    try {
      const { data: insertedData, error } = await supabase
        .from(tableName)
        .insert(data)
        .select()
      
      if (error) {
        console.error('Erreur lors de l\'insertion:', error)
        return { data: null, error }
      }
      
      return { data: insertedData, error: null }
    } catch (error) {
      console.error('Erreur:', error)
      return { data: null, error }
    }
  }

  // Exemple pour mettre à jour des données
  const updateData = async (tableName: string, id: string, data: any) => {
    try {
      const { data: updatedData, error } = await supabase
        .from(tableName)
        .update(data)
        .eq('id', id)
        .select()
      
      if (error) {
        console.error('Erreur lors de la mise à jour:', error)
        return { data: null, error }
      }
      
      return { data: updatedData, error: null }
    } catch (error) {
      console.error('Erreur:', error)
      return { data: null, error }
    }
  }

  // Exemple pour supprimer des données
  const deleteData = async (tableName: string, id: string) => {
    try {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id)
      
      if (error) {
        console.error('Erreur lors de la suppression:', error)
        return { error }
      }
      
      return { error: null }
    } catch (error) {
      console.error('Erreur:', error)
      return { error }
    }
  }

  // Hook pour écouter les changements en temps réel
  const useRealtime = (tableName: string, callback: (payload: any) => void) => {
    useEffect(() => {
      const channel = supabase
        .channel(`realtime-${tableName}`)
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: tableName },
          callback
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }, [tableName, callback])
  }

  return {
    fetchData,
    insertData,
    updateData,
    deleteData,
    useRealtime,
    user,
  }
}