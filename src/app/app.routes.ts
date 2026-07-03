import { Routes } from '@angular/router';
import { ServerComponent } from './status-server/server';
import { RegisterComponent } from './site/user/register-component/register-component';
import { ListComponent } from './site/admin/lists/list-component/list-component';
import { ConsultComponent } from './site/admin/consult-component/consult-component';
import { adminGuard } from './guards/admin.guard';
import { formComponentGuard } from './guards/form-component.guard';
import { HomeComponent } from './site/home/home';

export const routes: Routes = [
  { path: '', component: HomeComponent},
  { path: 'status', component: ServerComponent},
  { path: 'cadastrar_componente', component: RegisterComponent, canActivate: [formComponentGuard]},
  { path: 'lista_componentes', component: ListComponent, canActivate: [adminGuard]},
  { path: 'consultar_componente', component: ConsultComponent, canActivate: [adminGuard]}
]
