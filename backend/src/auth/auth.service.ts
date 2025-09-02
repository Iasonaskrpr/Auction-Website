import { Injectable } from '@nestjs/common';
import { SignInDto, SignUpDto } from './dto';

@Injectable()
export class AuthService {
    signin(dto: SignInDto){
        return "Signed in as "+dto.username
    }
    signup(dto: SignUpDto){

    }
}
