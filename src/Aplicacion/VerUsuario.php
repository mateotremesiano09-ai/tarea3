<?php

namespace App\Aplicacion;

class VerUsuario
{
    private $repositorio;
    public function __construct($repositorio)
    {
        $this->repositorio = $repositorio;
    }
    public function ejecutar($id)
    {
        return $this->repositorio->obtenerPorId($id);
    }
}