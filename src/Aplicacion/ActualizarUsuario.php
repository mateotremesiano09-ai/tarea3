<?php

namespace App\Aplicacion;

use App\Infraestructura\UsuarioRepositorio;

class ActualizarUsuario
{
    private UsuarioRepositorio $repositorio;

    public function __construct()
    {
        $this->repositorio = new UsuarioRepositorio();
    }
    public function ejecutar(int $id, string $nombre, string $email): bool
    {

        try {
            // 1. Buscamos el usuario existente en la base de datos
            $usuario = $this->repositorio->buscarPorId($id);
            $usuario->setNombre($nombre);
            $usuario->setEmail($email);
            if (!$usuario) {
                throw new \Exception("No se encontró el usuario para actualizar.");
            }

            // 2. Modificamos los datos de la entidad 
            // (Aquí podrías tener métodos en la entidad Auto como cambiarMarca, etc.)
            // Por ahora, usamos un método imaginario que actualice los campos:


            // 3. Persistimos los cambios a través del repositorio
            return $this->repositorio->actualizar($usuario);
        } catch (\Exception $e) {
            error_log("Error al actualizar el usuario: " . $e->getMessage());
            throw $e;
        }
    }
}
