from unittest.mock import patch
from app.services import retrieval

def test_delete_is_scoped(tmp_path):
    (tmp_path/'storage'/'chroma').mkdir(parents=True)
    with patch.object(retrieval,'BASE_DIR',tmp_path), patch.object(retrieval,'collection') as collection:
        retrieval.delete_user_documents(42)
        collection.return_value.delete.assert_called_once_with(where={'owner':'42'})
