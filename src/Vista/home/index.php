<?php

use App\Config\Settings; ?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>

<body>
    <h1>Bienvenido a la tarea 4</h1>
    <p>
        <a href="<?= Settings::getUrlBase() ?>usuarios/nuevo" class="btn">Nuevo</a>
        <a href="<?= Settings::getUrlBase() ?>usuarios/editar/5" class="btn">Editar</a>
        <a href="<?= Settings::getUrlBase()  ?>usuarios/crear" class="btn">Crear</a>
        <a href="<?= Settings::getUrlBase()  ?>usuarios/actualizar" class="btn">Actualizar</a>
    </p>
</body>

</html>