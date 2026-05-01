<?php

namespace App\Aplicacion;

use App\Infraestructura\UsuarioRepositorio;


class ListarUsuarios
{
    private UsuarioRepositorio $repository;

    public function __construct()
    {
        // Instanciamos directamente aquí para simplificar la llamada
        $this->repository = new UsuarioRepositorio();
    }

    public function ejecutar(): array
    {
        // Pedimos los datos al repositorio y los devolvemos
        $usuarios = $this->repository->listar();
        return $usuarios;
    }
}
