import { Body, Controller, HttpCode, HttpStatus, ParseIntPipe, Post, Req } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { SignInDto,SignUpDto } from "./dto";


@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}
    @Post('/signin')
    signin(){
        return "Signed in"
        //this.authService.signin(dto);
    }
    @Post('/signup')
    signup(){
        return "Signed up"
        //this.authService.signup(dto);
    }
    // @Post('/logout')
    // logout(@Body() dto: LogoutDto){
    //     this.authService.logout(dto);
    // }
    
}
