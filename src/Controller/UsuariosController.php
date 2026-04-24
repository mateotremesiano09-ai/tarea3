<?php

namespace App\Controller;

use App\Core\View;
use App\Dominio\Usuario;
use Exception;

class UsuariosController
{


    public function ver($id)
    {
        $usuarios = [];
        try {
            $usuarios = Usuario::listar();
            View::render('usuarios/ver', ['usuarios' => $usuarios]);
        } catch (Exception $e) {
            View::render('mensaje/comun.php', [
                'titulo' => 'Error al obtener los usuarios',
                'mensaje' => $e->getMessage(),
            ]);
        }
    }
    public function nuevo()
    {
        require_once 'views/usuario/nuevo.php';
    }
    // public function crear() {}
    // public function editar($id)
    // {
    //     $usuario = (new VerUsuario($repo))->ejecutar($id);
    //     require_once 'views/usuario/editar.php';
    // }
    // public function actualizar()
    // {
    //     $repo = $this->repo();
    //     (new ActualizarUsuario($repo))->ejecutar(
    //         $_POST['id'],
    //         $_POST['nombre'],
    //         $_POST['email']
    //     );
    //     header('Location: /usuarios');
    // }
}
