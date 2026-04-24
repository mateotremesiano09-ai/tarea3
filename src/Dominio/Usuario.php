<?php

namespace App\Dominio;

use App\Core\Conexion;
use PDOException;

class Usuario
{
    public $id;
    public $nombre;
    public $email;
    public $rol;
    public function __construct($id, $nombre, $email, $rol)
    {
        $this->id = $id;
        $this->nombre = $nombre;
        $this->email = $email;
        $this->rol = $rol;
    }
    public function obtenerNombreMayusculas()
    {
        return strtoupper($this->nombre);
    }
    public static function listar(): array
    {
        $pdo = null;
        $stmt = null;
        try {
            $pdo = Conexion::getPDOConnection();
            $sql = "SELECT id, nombre, email, rol FROM usuarios";
            $stmt = $pdo->query($sql);
            while ($row = $stmt->fetch()) {
                $usuario = self::arrayToUsuario($row);
                $usuarios[] = $usuario;
            }
            //retornar los usuarios
            return $usuarios;
        } catch (PDOException $e) {
            error_log("Error al obtener usuarios: " . $e->getMessage());
            return [];
        } finally {
            $stmt = null;
            $pdo = null;
        }
    }
    private static function arrayToUsuario(array $row): Usuario
    {
        return new Usuario(
            id: $row['id'],
            nombre: $row['nombre'],
            email: $row['email'],
            rol: $row['rol']
        );
    }

    /**
     * Get the value of id
     */
    public function getId()
    {
        return $this->id;
    }

    public function getNombre()
    {
        return $this->nombre;
    }

    /**
     * Get the value of email
     */
    public function getEmail()
    {
        return $this->email;
    }

    /**
     * Get the value of rol
     */
    public function getRol()
    {
        return $this->rol;
    }
}
