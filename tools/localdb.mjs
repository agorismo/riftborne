import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
export function database(filename=':memory:'){
 const sql=new DatabaseSync(filename)
 sql.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON')
 if(!sql.prepare("SELECT name FROM sqlite_master WHERE name='rb_accounts'").get())sql.exec(readFileSync(new URL('../drizzle/0001_multiplayer.sql',import.meta.url),'utf8'))
 function prepare(text,args=[]){
  const statement=sql.prepare(text)
  return {
   bind(...v){return prepare(text,v)},
   first(){return statement.get(...args)||null},
   all(){return {results:statement.all(...args)}},
   run(){return statement.run(...args)}
  }
 }
 return {prepare,batch(statements){
  sql.exec('BEGIN')
  try{const result=statements.map(q=>q.all());sql.exec('COMMIT');return result}
  catch(err){sql.exec('ROLLBACK');throw err}
 },close(){sql.close()}}
}
