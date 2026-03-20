import { Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Autor } from '../../models/autor.model';
import { Libro } from '../../models/libro.model';
import { Categoria } from '../../models/categoria.model';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { AutorService } from '../../services/autor';
import { CategoriaService } from '../../services/categoria';
import { LibroService } from '../../services/libro';
import Swal from 'sweetalert2';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-libro',
  templateUrl: './libro.html',
  styleUrls: ['./libro.css'],
  standalone: false  // <--- Solo añade esto y el error NG6008 morirá al instante   // ✅ corregido: plural
})
export class LibroComponent implements OnInit {

  libros: Libro[] = [];
  autores: Autor[] = [];
  categorias: Categoria[] = [];
  libro: Libro = {} as Libro;
  editar: boolean = false;
  idEditar: number | null = null;
  dataSource = new MatTableDataSource<Libro>([]);
  seleccionarArchivo!: File;
  imagenAnterior: string = "";
  libroSeleccionado: Libro | null = null;

  mostrarColumnas: string[] = [
    'detalles','idLibro','titulo','editorial','edicion','idioma','fechaPublicacion',
    'numEjemplares','precio','autor','categoria','acciones'
  ];

  @ViewChild('formularioLibro') formularioLibro!: ElementRef;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('modalLibro') modalLibro!: TemplateRef<any>;
  @ViewChild('modalDetalles') modalDetalles!: TemplateRef<any>;

  today: Date = new Date();

  constructor(
    private libroService: LibroService,
    private autorService: AutorService,
    private categoriaService: CategoriaService,
    private dialog: MatDialog,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.findAll();
    this.cargarAutores();
    this.cargarCategorias();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  findAll(): void {
    this.libroService.findAll().subscribe(data => {
      this.dataSource.data = data;
      if (this.paginator) this.dataSource.paginator = this.paginator;
      if (this.sort) this.dataSource.sort = this.sort;

      this.dataSource.filterPredicate = (libro: Libro, filtro: string) => {
        const texto = filtro.trim().toLowerCase();
        return libro.titulo.toLowerCase().includes(texto) ||
               libro.editorial.toLowerCase().includes(texto) ||
               (libro.autor?.nombre?.toLowerCase().includes(texto) ?? false) ||
               (libro.categoria?.categoria?.toLowerCase().includes(texto) ?? false);
      };
    });
  }

  cargarAutores(): void {
    this.autorService.findAll().subscribe(data => { this.autores = data; });
  }

  cargarCategorias(): void {
    this.categoriaService.findAll().subscribe(data => { this.categorias = data; });
  }

  save(): void {
    this.libroService.save(this.libro).subscribe(() => {
      this.libro = {} as Libro;
      this.findAll();
      Swal.fire('Éxito', 'Libro guardado correctamente', 'success');
    });
  }

  update(): void {
    if (this.idEditar !== null) {
      this.libroService.update(this.idEditar, this.libro).subscribe(() => {
        this.libro = {} as Libro;
        this.findAll();
        this.editar = false;
        this.idEditar = null;
        Swal.fire('Éxito', 'Libro actualizado correctamente', 'success');
      });
    }
  }

  delete(libro: Libro): void {
    Swal.fire({
      title: '¿Desea eliminar el libro?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    }).then((result) => {
      if (result.isConfirmed) {
        this.libroService.delete(libro.idLibro).subscribe(() => {
          this.findAll();
          Swal.fire('Eliminado', 'El libro ha sido eliminado', 'success');
        });
      }
    });
  }

  editarLibro(libro: Libro): void {
    this.libro = { ...libro };
    this.idEditar = libro.idLibro;
    this.editar = true;
    setTimeout(() => {
      this.formularioLibro.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  editarLibroCancelar(form: NgForm): void {
    this.libro = {} as Libro;
    this.idEditar = null;
    this.editar = false;
    form.resetForm();
  }

  guardarLibro(): void {
    if (this.editar && this.idEditar !== null) {
      this.update();
    } else {
      this.save();
    }
    this.dialog.closeAll();
  }

  filtroLibro(event: Event): void {
    const filtro = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filtro.trim().toLowerCase();
  }

  nombreCompletoAutor(autor: Autor): string {
    return autor ? `${autor.nombre} ${autor.apellido}` : '';
  }

  abrirModal(libro?: Libro): void {
    if (libro) {
      this.libro = { ...libro };
      this.editar = true;
      this.idEditar = libro.idLibro;
    } else {
      this.libro = {} as Libro;
      this.editar = false;
      this.idEditar = null;
    }

    this.dialog.open(this.modalLibro, {
      width: '800px',
      disableClose: true
    });
  }

  compareAutores(a1: Autor, a2: Autor): boolean {
    return a1 && a2 ? a1.idAutor === a2.idAutor : a1 === a2;
  }

  compareCategorias(c1: Categoria, c2: Categoria): boolean {
    return c1 && c2 ? c1.idCategoria === c2.idCategoria : c1 === c2;
  }

  onSeleccionarArchivo(event: any): void {
    this.seleccionarArchivo = event.target.files[0];
  }

  subirImagen(): void {
    const formData = new FormData();
    formData.append("file", this.seleccionarArchivo);

    if (this.libro.portada) {
      formData.append("oldImage", this.libro.portada);
    }

    this.http.post<{ ruta: string }>('http://localhost:8080/api/upload-portada', formData).subscribe(res => {
      this.libro.portada = res.ruta;
      this.imagenAnterior = res.ruta;
    });
  }

  abrirModalDetalles(libro: Libro): void {
    this.libroSeleccionado = libro;
    this.dialog.open(this.modalDetalles, { width: '500px' });
  }

  cerrarModal(): void {
    this.dialog.closeAll();
    this.libroSeleccionado = null;
  }
}
