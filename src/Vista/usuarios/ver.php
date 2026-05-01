<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Lista de Usuarios</title>
<body>
    <div class="contenedor">
        <h1>Lista de Usuarios</h1>

        <div class="btn-nuevo" style="text-align: left;">
            <a class="boton" href="/index.php/usuarios/nuevo">Nuevo Usuario</a>
        </div>

        <?php if (!empty($usuarios)): ?>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($usuarios as $usuario): ?>
                        <tr>
                            <td><?= htmlspecialchars($usuario->getId()) ?></td>
                            <td><?= htmlspecialchars($usuario->getNombre()) ?></td>
                            <td><?= htmlspecialchars($usuario->getEmail()) ?></td>
                            <td>
                                <div class="acciones">
                                    <a class="enlace-accion enlace-editar" href="/index.php/usuarios/editar/<?= $usuario->getId() ?>">Editar</a>
                                </div>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        <?php else: ?>
            <div class="mensaje">
                No hay usuarios registrados.
            </div>
        <?php endif; ?>

        <div style="text-align:center;">
            <a class="boton" href="<?= \App\Config\Settings::getUrlBase() ?>">Volver al menú</a>
        </div>
    </div>

</body>

</html>