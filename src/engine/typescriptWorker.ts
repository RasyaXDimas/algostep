import ts from 'typescript-browser';
import { serve } from './serve';
import { tsEvaluator } from './typescript';

const evaluate = tsEvaluator(ts);
evaluate('', '', []); // the first check is the slow one
serve(evaluate);
