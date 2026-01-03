<?php

use App\Models\Ticket;
use App\Policies\TicketPolicy;

protected $policies = [
    Ticket::class => TicketPolicy::class,
];
