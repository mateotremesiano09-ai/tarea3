<?php

namespace App\Controller;

use App\Aplicacion\ActualizarUsuario;
use App\Aplicacion\CrearUsuario;
use App\Aplicacion\ListarUsuarios;
use App\Aplicacion\ObtenerUsuarios;
use App\Core\View;
use App\Dominio\Usuario;
use Exception;

class UsuariosController
{
    /**
     * GET /usuarios
     * Alias por defecto para listar
     */
    public function index()
    {
        $this->listar();
    }

    /**
     * GET /usuarios/listar
     */
    public function listar()
    {
        try {
            $casoUso = new ListarUsuarios();
            $usuarios = $casoUso->ejecutar();
            View::render('usuarios/ver', ['usuarios' => $usuarios]);
        } catch (Exception $e) {
            $this->mostrarError("Error al listar", $e->getMessage());
        }
    }

    /**
     * GET /usuarios/nuevo
     */
    public function nuevo()
    {
        View::render('usuarios/formulariousuario', ['usuario' => null]);
    }
    /**
     * POST /usuarios/crear
     */
    public function crear()
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            header('Location: /index.php/usuarios/nuevo');
            exit;
        }
        try {
            $usuario = Usuario::crear(
                $_POST['nombre'],
                $_POST['email']
            );

            $casoUso = new CrearUsuario();
            $casoUso->ejecutar($usuario);

            header('Location: /index.php/usuarios');
            exit;
        } catch (Exception $e) {
            $this->mostrarError("Error al crear", $e->getMessage());
        }
    }

    /**
     * GET /usuarios/editar/{id}
     */
    public function editar($id = null)
    {
        try {
            if (!$id) {
                $this->mostrarError("Error", "ID no recibido para editar");
                return;
            }

            $casoUso = new ObtenerUsuarios();
            $usuario = $casoUso->ejecutar((int)$id);

            if (!$usuario) {
                throw new Exception("Usuario no encontrado.");
            }

            View::render('usuarios/formulariousuario', [
                'usuario' => $usuario
            ]);
        } catch (Exception $e) {
            $this->mostrarError("Error al cargar", $e->getMessage());
        }
    }

    /**
     * POST /usuarios/actualizar
     */
    public function actualizar()
    {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            header('Location: /index.php/usuarios');
            exit;
        }

        try {
            $casoUso = new ActualizarUsuario();

            $id     = (int)$_POST['id'];
            $nombre = $_POST['nombre'];
            $email  = $_POST['email'];

            if ($casoUso->ejecutar($id, $nombre, $email)) {
                header('Location: /index.php/usuarios');
                exit;
            }
        } catch (Exception $e) {
            $this->mostrarError("Error al actualizar", $e->getMessage());
        }
    }
    public function mostrarError($titulo, $mensaje)
    {
        View::render('mensaje/comun', [
            'titulo' => $titulo,
            'mensaje' => $mensaje,
        ]);
    }
}
