// One lab's tutor flow, loaded when the visitor starts to talk to that tutor.
import { labCourses, tutorFlows } from '../../../lib/ask/content.mjs';

export const getStaticPaths = () => tutorFlows.map((flow) => ({ params: { lab: flow.id }, props: { flow } }));
export const GET = ({ props: { flow } }) => new Response(JSON.stringify({ flow, courses: labCourses(flow.id) }), { headers: { 'Content-Type': 'application/json' } });
