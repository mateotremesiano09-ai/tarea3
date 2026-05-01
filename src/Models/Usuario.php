        <?php
        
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
        public function getId()
        {
                return $this->id;
        }
        public function getNombre()
        {
                return $this->nombre;
        }
        public function getEmail()
        {
                return $this->email;
        }
    }
