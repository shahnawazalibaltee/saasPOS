<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class TestEmail extends Mailable
{
    use Queueable, SerializesModels;

    public function build()
    {
        return $this->subject('POS System - SMTP Test Email')
                    ->html('<h1>SMTP Connection Successful!</h1><p>This is a test email from your POS System to verify your SMTP settings.</p>');
    }
}
