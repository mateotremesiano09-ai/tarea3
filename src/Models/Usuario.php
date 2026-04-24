   <?php

    namespace App\Dominio;

    class Usuario
    {
        public $id;
        public $nombre;
        public $email;
        public function __construct($id = null, $nombre, $email)
        {
            $this->id = $id;
            $this->nombre = $nombre;
            $this->email = $email;
        }

        /**
         * Get the value of id
         */
        public function getId()
        {
                return $this->id;
        }

        /**
         * Get the value of nombre
         */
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
    }
