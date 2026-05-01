<h1>Lista de Usuarios</h1>
<a href="/index.php/usuarios/nuevo">Nuevo</a>
<table border="1">
    <?php foreach ($usuarios as $u): ?>
        <tr>
            <td><?= $u->getNombre() ?></td>
            <td><?= $u->getEmail() ?></td>
            <td><a href="/index.php/usuarios/editar/<?= $u->getId() ?>">Editar</a></td>
        </tr>
    <?php endforeach; ?>
</table>