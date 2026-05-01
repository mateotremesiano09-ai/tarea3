<?php

namespace App\Dominio;

class Usuario implements \JsonSerializable
{
    public function __construct(
        private string $nombre,
        private string $email,
        private int $version = 0,
        private ?int $id = null
    ) {}

    /**
     * Factory Method para crear una instancia nueva de Usuario.
     * Útil para cuando recibes datos de un formulario o request.
     */
    public static function crear(
        string $nombre,
        string $email
    ): self {
        $instancia = new self(
            nombre: $nombre,
            email: $email
        );
        $instancia->validar();
        return $instancia;
    }

    /**
     * Factory Method para reconstruir desde datos de BD.
     */
    public static function desdeArreglo(array $row): self
    {
        return new self(
            nombre: $row['nombre'],
            email: $row['email'],
            version: $row['version'] ?? 0,
            id: $row['id'] ?? null
        );
    }

    public function validar(): void
    {
        if (empty(trim($this->nombre))) {
            throw new \Exception("El nombre no puede estar vacío.");
        }
        
        if (!filter_var($this->email, FILTER_VALIDATE_EMAIL)) {
            throw new \Exception("El email no es válido.");
        }
    }

    // Getters
    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNombre(): string
    {
        return $this->nombre;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function getVersion(): int
    {
        return $this->version;
    }

    // Setters
    public function setNombre(string $nombre): void
    {
        $this->nombre = $nombre;
    }

    public function setEmail(string $email): void
    {
        $this->email = $email;
    }

    public function setId(?int $id): void
    {
        $this->id = $id;
    }

    public function incrementarVersion(): void
    {
        $this->version++;
    }

    public function jsonSerialize(): array
    {
        return [
            'id' => $this->id,
            'nombre' => $this->nombre,
            'email' => $this->email,
            'version' => $this->version,
        ];
    }
}