import {Prop ,Schema,SchemaFactory} from '@nestjs/mongoose'
import {Role} from '../enums/role.enum'

@Schema({
  collection: 'users',
  timestamps: true,
  discriminatorKey: 'role',
})
export class User{
    @Prop({
        required:true,
        trim :true,
    })
    name!:string;
    @Prop({
        required:true,
        trim:true,
        unique:true,
        toLowerCase:true,
    })
    email!:string;
    @Prop({
        required:true,
        select:false,
    })
    password!:string;
    @Prop({
        type:String,
        enum:Object.values(Role),
        required:true
    })
    role!:Role
}

export const UserSchema =SchemaFactory.createForClass(User)