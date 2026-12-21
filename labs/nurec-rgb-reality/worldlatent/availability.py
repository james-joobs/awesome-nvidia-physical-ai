"""Read official public release endpoints; never substitute a base Wan model."""
import argparse,datetime,json,subprocess
from pathlib import Path


def fetch(url):
    result=subprocess.run(['curl','--fail','--silent','--show-error','--location','--max-time','30',url],capture_output=True,text=True)
    if result.returncode:raise RuntimeError('Official endpoint could not be checked: '+url)
    return json.loads(result.stdout)


def main():
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args()
    urls={'repo':'https://api.github.com/repos/WorldLatent/WorldLatent','releases':'https://api.github.com/repos/WorldLatent/WorldLatent/releases','hf_models':'https://huggingface.co/api/models?search=WorldLatent&limit=100'}
    repo=fetch(urls['repo']);releases=fetch(urls['releases']);models=fetch(urls['hf_models'])
    report={'schema':1,'checked_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'official_website':'https://worldlatent.github.io/','paper':'https://arxiv.org/abs/2611.31209','sources':urls,'code_repository':{'url':repo['html_url'],'size_kib':repo['size'],'license':repo.get('license'),'default_branch':repo['default_branch']},'releases':[{'tag':r['tag_name'],'assets':[x['browser_download_url'] for x in r['assets']]} for r in releases],'hf_search_results':[{'id':m['id'],'sha':m.get('sha')} for m in models],'inference_ready':False,'status':'blocked_missing_official_artifacts' if repo['size']==0 and not releases and not models else 'manual_artifact_verification_required','required':['WorldLatent-trained14B diffusion checkpoint, not base Wan','Trained WorldVAE fusion and modality encoders/decoders','Official inference code, normalization and camera/depth decoding conventions','Explicit code/model license or access terms'],'scope':'A nonempty repository or search match alone does not verify usable official inference. No model download or remote inference is performed.'}
    a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps(report,indent=2)+'\n');print(report['status'])


if __name__=='__main__':main()
