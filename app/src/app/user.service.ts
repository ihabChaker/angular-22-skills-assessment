import { Service } from '@angular/core';

@Service()
export class UserService {
  public isAdmin() {
    return false;
  }
}
