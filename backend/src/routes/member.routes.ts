import { Router } from 'express';
import { validate } from '../middleware/validate';
import * as memberService from '../services/member.service';
import { createMemberSchema, memberIdParamSchema } from '../validators/member.validator';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const members = await memberService.listMembers();
    res.json({ data: members });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate({ params: memberIdParamSchema }), async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const member = await memberService.getMemberById(id);
    res.json({ data: member });
  } catch (error) {
    next(error);
  }
});

router.post('/', validate({ body: createMemberSchema }), async (req, res, next) => {
  try {
    const member = await memberService.createMember(req.body);
    res.status(201).json({ data: member });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', validate({ params: memberIdParamSchema }), async (req, res, next) => {
  try {
    const id = String(req.params.id);
    await memberService.deleteMember(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
