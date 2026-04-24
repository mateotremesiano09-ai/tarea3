<?php

namespace App\Aplicacion;

use App\Infraestructura\UsuarioRepositorio;

class VerUsuario
{
    private $repo;
    public function __construct(UsuarioRepositorio $repo)
    {
        $this->repo = $repo;
    }
    public function ejecutar($id)
    {
        return $this->repo->obtenerPorId($id);
    }
}
