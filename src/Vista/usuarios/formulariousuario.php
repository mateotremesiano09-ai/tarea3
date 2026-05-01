<?php

use App\Config\Settings;
use App\Dominio\Usuario;
// Si viene un objeto usuario, cargamos sus datos, si no, campos vacíos
$isEdit = isset($usuario) && $usuario !== null;
$action = $isEdit ? "/index.php/usuarios/actualizar" : "/index.php/usuarios/crear";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title><?= $isEdit ? 'Editar' : 'Registrar' ?> Usuario</title>
</head>

<body>
    <h2><?= $isEdit ? 'Editar Usuario: ' . $usuario->getNombre() : 'Registrar Nuevo Usuario' ?></h2>

    <form action="<?= $action ?>" method="POST">

        <?php if ($isEdit): ?>
            <input type="hidden" name="id" value="<?= $usuario->getId() ?>">
            <input type="hidden" name="version" value="<?= $usuario->getVersion() ?>">
            <div>
                <label for="id">Id:</label>
                <input
                    type="text" id="id" name="id" maxlength="10" required
                    placeholder="Ej: 123456789"
                    value="<?= $usuario->getId() ?>"
                    readonly style="background-color: #eee;">
                <small>(El id no se puede modificar)</small>
            </div>
        <?php endif; ?>

        <div>
            <label for="nombre">Nombre:</label>
            <input
                type="text" id="nombre" name="nombre" required
                value="<?= $isEdit ? $usuario->getNombre() : '' ?>">
        </div>

        <div>
            <label for="email">Email:</label>
            <input
                type="email" id="email" name="email" required
                value="<?= $isEdit ? $usuario->getEmail() : '' ?>">
        </div>

        <div>
            <button type="submit">
                <?= $isEdit ? 'Guardar Cambios' : 'Registrar Usuario' ?>
            </button>

            <?php if ($isEdit): ?>
                <a href="<?= Settings::getUrlBase() ?>">Cancelar</a>
            <?php endif; ?>
        </div>
    </form>
</body>

</html>