from alembic import op
import sqlalchemy as sa
revision='8f12_learning_records'
down_revision='6394faa7e6c3'
branch_labels=None
depends_on=None

def upgrade():
    op.create_table('learning_records',sa.Column('id',sa.Integer(),primary_key=True),sa.Column('user_id',sa.Integer(),sa.ForeignKey('users.id',ondelete='CASCADE'),nullable=False),sa.Column('kind',sa.String(40),nullable=False),sa.Column('payload',sa.JSON(),nullable=False),sa.Column('created_at',sa.DateTime(timezone=True),server_default=sa.func.now(),nullable=False))
    op.create_index('ix_learning_records_user_id','learning_records',['user_id'])

def downgrade():
    op.drop_table('learning_records')
