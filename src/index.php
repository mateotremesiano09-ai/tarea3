<?php

require_once __DIR__ . '/../vendor/autoload.php';

use App\Controller\UsuarioController;

$url = explode('/', $_SERVER['REQUEST_URI']);

$controller = new UsuarioController();

if ($url[1] === 'usuario' && $url[2] === 'editar') {
    $controller->editar($url[3]);
}