       <?php

        namespace App\Infraestructura;

        use App\Dominio\Usuario;
        use PDO;

        class UsuarioRepositorio
        {
            private $db;

            // Dependency Injection of PDO
            public function __construct(PDO $db)
            {
                $this->db = $db;
            }

            // SQL PARA INSERTAR (Alta)
            public function guardar(Usuario $usuario)
            {
                $sql = "INSERT INTO usuarios (nombre, email) VALUES (:nombre, :email)";
                $stmt = $this->db->prepare($sql);
                $stmt->bindParam(':nombre', $usuario->nombre, PDO::PARAM_STR);
                $stmt->bindParam(':email', $usuario->email, PDO::PARAM_STR);
                return $stmt->execute();
            }

            // SQL PARA EDITAR (Recuperar datos)
            public function obtenerPorId($id)
            {
                $sql = "SELECT * FROM usuarios WHERE id = :id";
                $stmt = $this->db->prepare($sql);
                $stmt->bindParam(':id', $id, PDO::PARAM_INT);
                $stmt->execute();
                $datos = $stmt->fetch(PDO::FETCH_ASSOC);
                // Assumes Usuario class exists in App\Dominio
                return $datos ? new Usuario($datos['id'], $datos['nombre'], $datos['email']) : null;
            }

            // SQL PARA MODIFICAR (Actualizar)
            public function actualizar(Usuario $usuario)
            {
                $sql = "UPDATE usuarios SET nombre = :nombre, email = :email WHERE id = :id";
                $stmt = $this->db->prepare($sql);
                $stmt->bindParam(':nombre', $usuario->nombre, PDO::PARAM_STR);
                $stmt->bindParam(':email', $usuario->email, PDO::PARAM_STR);
                $stmt->bindParam(':id', $usuario->id, PDO::PARAM_INT);
                return $stmt->execute();
            }
        }
