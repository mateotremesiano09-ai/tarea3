   <?php

    namespace App\Aplicacion;

    use App\Infraestructura\UsuarioRepositorio;
    use App\Dominio\Usuario;

    class CrearUsuario
    {
        private $repo;
        public function __construct(UsuarioRepositorio $repo)
        {
            $this->repo = $repo;
        }
        public function ejecutar($nombre, $email)
        {
            $usuario = new Usuario(null, $nombre, $email);
            return $this->repo->guardar($usuario);
        }
    }