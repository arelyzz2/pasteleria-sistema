package com.pasteleria.business;

import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import com.pasteleria.dto.request.ProductoRequest;
import com.pasteleria.dto.response.ProductoResponse;
import com.pasteleria.entity.Producto;
import com.pasteleria.repository.ProductoRepository;
import jakarta.persistence.criteria.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class ProductoBusinessTest {

    @Mock
    private ProductoRepository productoRepository;

    @InjectMocks
    private ProductoBusiness productoBusiness;

    private Producto crearProductoMock() {
        Producto p = new Producto();
        p.setId(1L);
        p.setNombre("Torta Tres Leches");
        p.setPrecio(35.0);
        p.setDescripcion("Clásica");
        p.setImagenUrl("img.png");
        return p;
    }

    @Test
    void listarProductos() {
        when(productoRepository.findAll()).thenReturn(List.of(crearProductoMock()));
        assertEquals(1, productoBusiness.listar().size());
    }

    @Test
    @SuppressWarnings("unchecked")
    void filtrarConCriteriaTodosLosFiltros() {
        when(productoRepository.findAll(any(Specification.class))).thenReturn(List.of(crearProductoMock()));
        List<ProductoResponse> res = productoBusiness.filtrarConCriteria("torta", "pasteles", true, 10.0, 100.0);
        assertEquals(1, res.size());

        ArgumentCaptor<Specification<Producto>> captor = ArgumentCaptor.forClass(Specification.class);
        verify(productoRepository).findAll(captor.capture());

        Root<Producto> root = mock(Root.class);
        CriteriaQuery<?> query = mock(CriteriaQuery.class);
        CriteriaBuilder cb = mock(CriteriaBuilder.class);
        Path<Object> path = mock(Path.class);
        when(root.get(anyString())).thenReturn(path);
        when(cb.lower(any())).thenReturn(mock(Expression.class));
        when(cb.like(any(), anyString())).thenReturn(mock(Predicate.class));
        when(cb.equal(any(), any())).thenReturn(mock(Predicate.class));
        when(cb.greaterThanOrEqualTo(any(Expression.class), any(Double.class))).thenReturn(mock(Predicate.class));
        when(cb.lessThanOrEqualTo(any(Expression.class), any(Double.class))).thenReturn(mock(Predicate.class));
        when(cb.and(any(Predicate[].class))).thenReturn(mock(Predicate.class));

        Predicate predicate = captor.getValue().toPredicate(root, query, cb);
        assertNotNull(predicate);
    }

    @Test
    @SuppressWarnings("unchecked")
    void filtrarConCriteriaSinFiltros() {
        when(productoRepository.findAll(any(Specification.class))).thenReturn(List.of());
        assertTrue(productoBusiness.filtrarConCriteria(" ", null, null, null, null).isEmpty());
    }

    @Test
    void crearYValidarProducto() {
        ProductoRequest req = new ProductoRequest();
        assertThrows(ResponseStatusException.class, () -> productoBusiness.crear(req));

        req.setNombre("Torta");
        req.setPrecio(-5.0);
        assertThrows(ResponseStatusException.class, () -> productoBusiness.crear(req));

        req.setPrecio(35.0);
        when(productoRepository.save(any(Producto.class))).thenReturn(crearProductoMock());
        assertEquals("Torta Tres Leches", productoBusiness.crear(req).getNombre());
    }

    @Test
    void actualizarProducto() {
        ProductoRequest req = new ProductoRequest();
        req.setNombre("Torta");
        req.setPrecio(40.0);

        when(productoRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResponseStatusException.class, () -> productoBusiness.actualizar(99L, req));

        when(productoRepository.findById(1L)).thenReturn(Optional.of(crearProductoMock()));
        when(productoRepository.save(any(Producto.class))).thenReturn(crearProductoMock());
        assertNotNull(productoBusiness.actualizar(1L, req));
    }

    @Test
    void eliminarProducto() {
        when(productoRepository.existsById(99L)).thenReturn(false);
        assertThrows(ResponseStatusException.class, () -> productoBusiness.eliminar(99L));

        when(productoRepository.existsById(1L)).thenReturn(true);
        productoBusiness.eliminar(1L);
        verify(productoRepository).deleteById(1L);
    }
}