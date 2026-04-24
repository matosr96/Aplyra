import { MongoClient as DriverMongoClient, type Db } from 'mongodb';

export class MongoClient {
  private client: DriverMongoClient | null = null;
  private db: Db | null = null;

  constructor(
    private readonly uri: string,
    private readonly dbName: string,
  ) {}

  async conectar(): Promise<Db> {
    if (this.db) return this.db;
    this.client = new DriverMongoClient(this.uri);
    await this.client.connect();
    this.db = this.client.db(this.dbName);
    return this.db;
  }

  obtenerDb(): Db {
    if (!this.db) throw new Error('MongoClient: llamar a conectar() primero.');
    return this.db;
  }

  async cerrar(): Promise<void> {
    await this.client?.close();
    this.client = null;
    this.db = null;
  }
}
