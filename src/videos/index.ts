/* Video registry — automatic. Every folder src/videos/<slug>/ with an index.tsx exporting `video`
   becomes a composition; no list to maintain. So does a style version, src/videos/<slug>/<style>/index.tsx.
   Folders starting with "_" (the starters) are skipped. */
import type {VideoDef} from './types';
import {video as template} from './_template';
import {video as templateWhiteboard} from './_template-whiteboard';
import {video as templatePlayful} from './_template-playful';

type Ctx = {keys(): string[]; (key: string): {video?: VideoDef}};
declare const require: {context(dir: string, deep: boolean, filter: RegExp): Ctx};

const ctx = require.context('./', true, /^\.\/[a-z0-9][a-z0-9-]*\/(?:(?:catalog|whiteboard|playful)\/)?index\.tsx$/);

export const VIDEOS: VideoDef[] = ctx
  .keys()
  .map((k) => ctx(k).video)
  .filter((v): v is VideoDef => !!v)
  .sort((a, b) => a.id.localeCompare(b.id));

/** the starters, shown in Studio under "examples": playful (default), catalog and whiteboard */
export const TEMPLATES = [template, templateWhiteboard, templatePlayful];
