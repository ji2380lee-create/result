create database test01;

use test01;

set SQL_SAFE_UPDATES = 0;
set SQL_SAFE_UPDATES = 1;

CREATE TABLE posts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  views INT DEFAULT 0
);

# 문제 1. 글 작성 (INSERT)
insert into posts (title,content) values ('첫 번쨰 과제','MySQL 퀴즈를 풀고 있어요');

select * from posts;

#문제 2. 여러 글 한 번에 추가 (INSERT 여러 개) 다음 3개의 글을 한 번의 쿼리로 posts 테이블에 삽입하세요:
insert into posts (title,content) values ('공지사항','내일은 휴강입니다'),
										 ('질문 있습니다','WHERE 절이 뭐예요?'),
										 ('감사합니다','선생님 감사합니다');

#문제 3. 특정 글 조회 (SELECT + WHERE) id가 2인 글만 조회하는 SQL을 작성하세요.
select * from posts where id = 3;

#🔹 문제 4. 검색 기능 (LIKE)
select * from posts where title like '%감사%';
# '%감사' - 감사로 끝나는 문서를 찾는 것
# '감사%' - 감사로 시작하는 문서를 찾는 것

#문제 5. 글 수정 (UPDATE)
Update posts set views = views +1 where id = 1;

#🔹 문제 6. 글 삭제 (DELETE)
delete from posts where title = '질문 있습니다';

#문제 7. 최신 글 2개만 보기 (ORDER BY + LIMIT)
select * from posts order by id desc limit 2;

#🔹 문제 8. (심화) 페이징 – 두 번째 페이지 보기
select * from posts order by id desc limit 2 offset 2;
######################################################################################
create table users(
	id int primary key auto_increment,
    name varchar(50) not null,
    email varchar(100) not null unique,
    created_at timestamp default current_timestamp
    );



drop table users;

create table posts(
	id int primary key auto_increment,
	title varchar(100) not null,
    content text not null,
    user_id int not null,
    created_at timestamp default current_timestamp,
    views int default 0,
    foreign key (user_id) references users(id)
    );

insert into users (name, email) values ('김철수', 'kim@email.com'),
									   ('이영희', 'lee@email.com');
                                       
select * from users;

insert into posts (title, content, user_id)
	values ('첫 번째 글', '안녕하세요!', 1),
		   ('자기소개', '저는 개발을 배우고 있습니다.', 1),
		   ('좋아하는 음식', '피자와 치킨을 좋아합니다!', 26),
           ('오늘의 일상', '오늘은 MySQL을 배웠어요.', 1),
		   ('프로젝트 계획', '게시판 프로젝트를 완성하고 싶습니다.', 27);

select * from users;
select * from posts;

#Inner join
select p.id, p.title, p.content, u.name,
	p.created_at from posts as p 
    inner join users as u on p.user_id = u.id;
########################################################################################################
create table users4(
	id int primary key auto_increment, 
	user_id varchar(50),
    name varchar(50) not null,
    address varchar(100) not null unique
    );
    
    insert into users4 (user_id, name, address) values ('JYP','박진영','서울'),
	('SM','박진영','대전'),
    ('YG','박진영','경기');
    
    select * from users2;
    drop table users2;
create table orders (
	order_id int primary key auto_increment,
	product_name varchar(100) not null,
    content text not null,
    user_id int not null,
    created_at timestamp default current_timestamp,
    views int default 0,
    foreign key (user_id) references users(id)
);
    
    



















