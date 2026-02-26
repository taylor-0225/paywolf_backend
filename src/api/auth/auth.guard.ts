import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ADMIN_ROLE, CLIENT_ROLE, IS_PUBLIC_KEY, ROLES_KEY, STAFF_ROLE } from "./constants";
import { Request } from "express";
import { Reflector } from "@nestjs/core";
import { UserService } from "../user/user.service";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Enable public routes without authentication
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      console.log("Empty token");
      throw new UnauthorizedException();
    }

    try {
      // 💡 We're assigning the payload to the request object here
      // so that we can access it in our route handlers
      request["user"] = await this.jwtService.verifyAsync(token);
    } catch (e) {
      console.log("verify failed", e, token);
      throw new UnauthorizedException();
    }

    // Check role
    let roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    // Default Admin role
    if (!roles) {
      roles = [ADMIN_ROLE, CLIENT_ROLE];
    }

    if (!this.matchRoles(roles, request["user"]["role"])) {
      console.log("role not match", roles, request["user"]["role"]);
      throw new UnauthorizedException();
    }

    if (request["user"]["isActive"] !== undefined && request["user"]["isActive"] == false) {
      throw new HttpException("Your account was suspended! Please contact with team.", HttpStatus.BAD_REQUEST);
    }

    // Set role
    request["is_admin"] = request["user"]["role"] == ADMIN_ROLE || request["user"]["role"] == STAFF_ROLE;
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(" ") ?? [];
    return type === "Bearer" ? token : undefined;
  }

  // allow all if requireRoles are empty
  private matchRoles(requireRoles: string[], userRole: string): boolean {
    let role = userRole;
    if (role == STAFF_ROLE) {
      // stuff is same with admin. but has a few limit
      role = ADMIN_ROLE;
    }
    return requireRoles.includes(role);
  }
}
