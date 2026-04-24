   <?php

    namespace App\Aplicacion;

    use App\Infraestructura\UsuarioRepositorio;
    use App\Dominio\Usuario;

    class ActualizarUsuario
    {
        private $repo;

        public function __construct(UsuarioRepositorio $repo)
        {
            $this->repo = $repo;
        }

        public function ejecutar($id, $nombre, $email)
        {
            $usuario = new Usuario($id, $nombre, $email);
            return $this->repo->actualizar($usuario);
        }
    }