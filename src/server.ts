import express, { Response, Request } from 'express';

import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth';

const app = express();
const PORT = process.env.PORT || 3000;

app.all('/api/auth/{*any}', toNodeHandler(auth));

// Mount express json middleware after Better Auth handler
// or only apply it to routes that don't interact with Better Auth
app.use(express.json());

app.get('/', (_req, res) => {
  res.send('Hello TypeScript + Express + ESLint + Prettier!');
});

app.post('/signup', async (req: Request, res: Response) => {
  const { email, name, password } = req.body;
  const response = await auth.api.signUpEmail({
    body: {
      email,
      name,
      password,
    },
  });

  console.log({ response });
  return res.json(response);
});

app.get('/sso', async (req: Request, res: Response) => {
  const response = await auth.api
    .signInSocial({
      body: {
        provider: 'google',
      },
      asResponse: true,
    })
    .then(async (res) => {
      console.log({ signInSocialHeaders: res.headers });

      const data = await res.json();
      return data as { url: string };
    })
    .catch((error) => {
      return error;
    });
  console.log(response.url);
  return res?.redirect(response.url);
});

app.listen(PORT, () => {
  console.log(`Better Auth app listening on port ${PORT}`);
});
