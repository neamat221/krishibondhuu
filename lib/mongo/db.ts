import { promises as dnsPromises, setServers } from "node:dns";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;
const configuredDnsServers = process.env.MONGODB_DNS_SERVERS;

if (configuredDnsServers) {
  const dnsServers = configuredDnsServers
    .split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (dnsServers.length > 0) {
    setServers(dnsServers);
    dnsPromises.setServers(dnsServers);
  }
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient> | undefined;

function createClientPromise() {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured.");
  }
  return new MongoClient(mongoUri).connect();
}

export async function connectToMongoDB() {
  if (process.env.NODE_ENV !== "production") {
    if (!global._mongoClientPromise) {
      global._mongoClientPromise = createClientPromise();
    }

    const cached = global._mongoClientPromise;
    void cached.catch(() => {
      if (global._mongoClientPromise === cached) {
        global._mongoClientPromise = undefined;
      }
    });
    return cached;
  }

  if (!clientPromise) {
    clientPromise = createClientPromise();
    const pending = clientPromise;
    void pending.catch(() => {
      if (clientPromise === pending) {
        clientPromise = undefined;
      }
    });
  }
  return clientPromise;
}

export async function getDb(dbName = "krishibondhu") {
  const connectedClient = await connectToMongoDB();
  return connectedClient.db(dbName);
}
