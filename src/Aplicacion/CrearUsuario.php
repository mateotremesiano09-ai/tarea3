<?php

namespace App\Aplicacion;

use App\Dominio\Usuario;
use App\Infraestructura\UsuarioRepositorio;

class CrearUsuario
{
    private UsuarioRepositorio $repositorio;

    public function __construct()
    {
        $this->repositorio = new UsuarioRepositorio();
    }

    /**
     * Recibe la entidad Usuario ya validada desde el controlador.
     */
    public function ejecutar(Usuario $usuario): bool
    {
        try {
            return $this->repositorio->guardar($usuario);
        } catch (\Exception $e) {
            error_log("Error al persistir el usuario: " . $e->getMessage());
            throw $e;
        }
    }
}
