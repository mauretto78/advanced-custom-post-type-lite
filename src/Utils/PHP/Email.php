<?php

namespace ACPT_Lite\Utils\PHP;

class Email
{
    /**
     * @param mixed $email
     *
     * @return string|null
     */
    public static function sanitize($email)
    {
        if (!is_string($email)) {
            return null;
        }

        return sanitize_email(strip_tags($email));
    }
}
