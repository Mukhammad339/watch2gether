import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core'
export const signals=sqliteTable('signals',{id:integer().primaryKey({autoIncrement:true}),room:text().notNull(),sender:text().notNull(),stamp:integer().notNull(),body:text().notNull()})
