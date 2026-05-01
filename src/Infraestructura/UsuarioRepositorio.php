<?php

namespace App\Infraestructura;

use App\Core\Conexion;
use App\Dominio\Usuario;
use PDO;
use PDOException;

class UsuarioRepositorio
{
    private ?PDO $pdo;

    public function __construct()
    {
        // Obtenemos la conexión una sola vez
        $this->pdo = Conexion::getPDOConnection();
    }
    public function crear(\App\Dominio\Usuario $usuario): bool
    {
        try {
            $sql = "INSERT INTO usuarios (nombre, email) VALUES (:nombre, :email)";
            $stmt = $this->pdo->prepare($sql);

            return $stmt->execute([
                ':nombre' => $usuario->getNombre(),
                ':email'  => $usuario->getEmail()
            ]);
        } catch (\PDOException $e) {
            die("Error al crear usuario: " . $e->getMessage());
        }
    }
    public function listar(): array
    {
        $sql = "SELECT id,nombre,email FROM usuarios";

        try {
            $stmt = $this->pdo->query($sql);
            $usuarios = [];

            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                // Usamos un método de reconstrucción que no sea 
                // tan estricto como el 'crear' de los formularios.
                $usuarios[] = Usuario::desdeArreglo($row);
            }

            return $usuarios;
        } catch (PDOException $e) {
            error_log("Error al listar usuarios: " . $e->getMessage());
            return [];
        }
    }

    /**
     * Guarda un usuario nuevo o actualiza uno existente (Persistencia).
     */
    public function guardar(Usuario $usuario): bool
    {
        if ($usuario->getId() === null) {
            $sql = "INSERT INTO usuarios (nombre, email) 
                VALUES (:nombre, :email)";

            $stmt = $this->pdo->prepare($sql);
            return $stmt->execute([
                ':nombre' => $usuario->getNombre(),
                ':email'  => $usuario->getEmail()
            ]);
        }
        $sql = "UPDATE usuarios 
            SET nombre = :nombre, email = :email
            WHERE id = :id";

        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([
            ':id'     => $usuario->getId(),
            ':nombre' => $usuario->getNombre(),
            ':email'  => $usuario->getEmail()
        ]);
    }

    private function insertar(Usuario $usuario): bool
    {
        $sql = "INSERT INTO usuario (nombre, email) 
                VALUES (:nombre, :email,)";

        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([
            ':nombre' => $usuario->getNombre(),
            ':email' => $usuario->getEmail(),
            ':version' => $usuario->getVersion()
        ]);
    }

    public function actualizar(Usuario $usuario): bool
{
    $sql = "UPDATE usuarios SET 
                nombre = :nombre, 
                email = :email
            WHERE id = :id";

    $stmt = $this->pdo->prepare($sql);

    return $stmt->execute([
        ':id'     => $usuario->getId(),
        ':nombre' => $usuario->getNombre(),
        ':email'  => $usuario->getEmail()
    ]);
}
    public function buscarPorId(int $id): ?Usuario
    {
        $sql = "SELECT * FROM usuarios WHERE id = :id";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([':id' => $id]);

        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ? Usuario::desdeArreglo($row) : null;
    }
}