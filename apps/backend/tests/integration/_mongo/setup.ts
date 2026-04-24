import { MongoMemoryServer } from 'mongodb-memory-server';
import { MongoClient } from '@infrastructure/persistence/mongodb/MongoClient.js';

export interface MongoFixture {
  cliente: MongoClient;
  uri: string;
  cerrar(): Promise<void>;
}

export async function arrancarMongo(): Promise<MongoFixture> {
  const servidor = await MongoMemoryServer.create();
  const uri = servidor.getUri();
  const cliente = new MongoClient(uri, 'aplyra_test');
  await cliente.conectar();
  return {
    cliente,
    uri,
    async cerrar() {
      await cliente.cerrar();
      await servidor.stop();
    },
  };
}
