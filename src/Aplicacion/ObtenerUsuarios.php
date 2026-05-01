<?php

namespace App\Aplicacion;

use App\Dominio\Usuario;
use App\Infraestructura\UsuarioRepositorio;

class ObtenerUsuarios
{
    private UsuarioRepositorio $repositorio;
    public function __construct()
    {
        $this->repositorio = new UsuarioRepositorio();
    }

    public function ejecutar(int $id): ?Usuario
    {
        $usuario=null;
        try {
            $usuario= $this->repositorio->buscarPorId($id);
            return $usuario;
        } catch (\Exception $e) {
            error_log("Error al obtener el usuario: " . $e->getMessage());
            return null;
        }
    }
}
