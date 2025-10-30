import Fastify from 'fastify'
import fastifyView from '@fastify/view'
import fastifyFormbody from '@fastify/formbody'	
import ejs from 'ejs'
import sqlite from 'node:sqlite';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const database = new DatabaseSync('./messages.db');

const fastify = Fastify()

fastify.register(fastifyView, {
	engine: {
		ejs
	}
})

fastify.register(fastifyFormbody)

// const init = fs.readFileSync('./init.sql', 'utf-8');
// database.exec(init); 	

// const messages = [
// 	'Hello, is anybody out there?',
// 	'Who\'s there?'
// ]

fastify.get('/', async (req, rep) => {
	const messages = database.prepare('SELECT content FROM messages').all().map(row => row.content);
	// use the async handler and the view method from the plugin
	await rep.view("index.ejs", { messages });
	return
})

fastify.post('/message', async (req, rep) => {
	const { message } = req.body;
	database.prepare('INSERT INTO messages (content) VALUES (?)').run(message);
	// messages.push(message);
	const messages = database.prepare('SELECT content FROM messages').all().map(row => row.content);
	await rep.view("index.ejs", { messages });
})

fastify.listen({ port: 3000 }, (err) => {
	if (err) throw err;
	console.log(`server listening on ${fastify.server.address().port}`);
})