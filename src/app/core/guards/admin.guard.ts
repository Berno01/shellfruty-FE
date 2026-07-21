import { Injectable } from "@angular/core";
import {
  CanActivate,
  Router,
  UrlTree,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from "@angular/router";
import { AuthService } from "../services/auth.service";

@Injectable({ providedIn: "root" })
export class AdminGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): boolean | UrlTree {
    const user = this.authService.currentUser;
    if (!user) {
      return this.router.createUrlTree(["/login"]);
    }
    if (user.id_rol !== 1) {
      return this.router.createUrlTree(["/ventas"]);
    }
    return true;
  }
}
