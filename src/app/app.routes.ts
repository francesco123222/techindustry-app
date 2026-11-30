import { Routes } from '@angular/router';
import { ServerComponent } from './status-server/server';
import { RegisterComponent } from './site/user/register-component/register-component';
import { ListComponent } from './site/admin/lists/list-component/list-component';
import { ConsultComponent } from './site/admin/consult-component/consult-component';
import { adminGuard } from './guards/admin.guard';
import { formComponentGuard } from './guards/form-component.guard';
import { HomeComponent } from './site/home/home';
import { UserRegister } from './site/user/register/user.register';
import { UserLogin } from './site/user/login/user.login';
import { ListUser } from './site/admin/lists/list-user/list-user';
import { HomeAdmin } from './site/home-admin/home-admin';
import { AdminLogin } from './site/admin/login/admin.login';
import { BuyComponent } from './site/user/buy-component/buy-component';
import { OrderTrackComponent } from './site/user/ordertrack/ordertrack';

export const routes: Routes = [
  { path: '', component: HomeComponent},
  { path: 'admin', component: HomeAdmin, canActivate: [adminGuard]},
  { path: 'status', component: ServerComponent, canActivate: [adminGuard]},
  { path: 'registrar', component: UserRegister},
  { path: 'logar', component: UserLogin},
  { path: 'logar-admin', component: AdminLogin},
  { path: 'cadastrar_componente', component: RegisterComponent, canActivate: [formComponentGuard]},
  { path: 'comprar_componente', component: BuyComponent},
  { path: 'acompanhar_pedidos', component: OrderTrackComponent},
  { path: 'lista_componentes', component: ListComponent, canActivate: [adminGuard]},
  { path: 'lista_usuarios', component: ListUser, canActivate: [adminGuard]},
  { path: 'consultar_componente', component: ConsultComponent, canActivate: [adminGuard]}
]

//import { userGuard } from './guards/user.guard';
