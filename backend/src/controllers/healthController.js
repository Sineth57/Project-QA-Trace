import { getHealthStatus } from '../services/healthService.js';

export async function getHealth(req, res, next) {
  try {
    res.json(await getHealthStatus());
  } catch (err) {
    next(err);
  }
}
