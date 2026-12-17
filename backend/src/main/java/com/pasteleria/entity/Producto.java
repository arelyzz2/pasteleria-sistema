package com.pasteleria.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "productos")
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;
    private Double precio;      // Precio base o precio mínimo (ej: 70.00)
    private Double precioMax;   // Opcional: precio máximo para rangos (ej: 125.00), null si es precio único

    private String categoria;   // Ej: "Tortas y postres", "Rollos DC", "Cheesecakes", "Pastelería Salada"
    private Boolean recomendado = true;

    @Column(length = 600)
    private String descripcion;

    @Lob
    private String imagenUrl;

    public Producto() {}

    // Constructor original (mantiene compatibilidad con tu código existente)
    public Producto(String nombre, Double precio, String descripcion, String imagenUrl) {
        this.nombre = nombre;
        this.precio = precio;
        this.descripcion = descripcion;
        this.imagenUrl = imagenUrl;
    }

    // Constructor completo para el nuevo catálogo
    public Producto(String nombre, Double precio, Double precioMax, String categoria, Boolean recomendado, String descripcion, String imagenUrl) {
        this.nombre = nombre;
        this.precio = precio;
        this.precioMax = precioMax;
        this.categoria = categoria;
        this.recomendado = recomendado;
        this.descripcion = descripcion;
        this.imagenUrl = imagenUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public Double getPrecio() { return precio; }
    public void setPrecio(Double precio) { this.precio = precio; }

    public Double getPrecioMax() { return precioMax; }
    public void setPrecioMax(Double precioMax) { this.precioMax = precioMax; }

    public String getCategoria() { return categoria; }
    public void setCategoria(String categoria) { this.categoria = categoria; }

    public Boolean getRecomendado() { return recomendado; }
    public void setRecomendado(Boolean recomendado) { this.recomendado = recomendado; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getImagenUrl() { return imagenUrl; }
    public void setImagenUrl(String imagenUrl) { this.imagenUrl = imagenUrl; }
}