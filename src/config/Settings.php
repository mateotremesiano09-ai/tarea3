<?php

namespace App\Config;

class Settings
{
    const URL_PREFIX = '/';
    const DB_HOST = 'db';
    const DB_PORT = '3306';
    const DB_NAME = 'mvc_db';
    const DB_USER = 'root';
    const DB_PASSWORD = 'root';
    const DB_CHARSET = 'utf8mb4';
    public static function getUrlBase()
    {
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        return 'http://' . $host . self::URL_PREFIX . 'index.php/';
    }
}
