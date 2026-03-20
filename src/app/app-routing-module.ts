import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ClienteComponent } from './components/cliente/cliente';
import { AutorComponent } from './components/autor/autor';
import { CategoriaComponent } from './components/categoria/categoria';

const routes: Routes = [
  { path: 'clientes', component: ClienteComponent },
  { path: 'autores', component: AutorComponent },
  { path: 'categorias', component: CategoriaComponent },
  { path: '', redirectTo: '/clientes', pathMatch: 'full' } // ruta por defecto
  { path: 'libros', component: LibroComponent }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
