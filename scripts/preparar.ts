import {run,migrate} from './db.js';
import {loadHistory} from './historico.js';
import {seed} from './sembrar.js';
await run(async c=>{await loadHistory(c);await migrate(c);await seed(c);});
